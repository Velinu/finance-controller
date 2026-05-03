import { Injectable } from '@nestjs/common';
import { CategoriesService } from 'src/categories/categories.service';
import { CATEGORIES, CATEGORY_MAP, SIMILARITY_THRESHOLD } from './ai.constans';
import * as natural from 'natural';

@Injectable()
export class AiService {
  private readonly runtimeCache = new Map<string, string>();
  private readonly tokenizer = new natural.WordTokenizer();
  private readonly stemmer = natural.PorterStemmerPt;

  constructor(private categoriesService: CategoriesService) {}

  async categorizeBatch(descriptions: string[]): Promise<Map<string, string>> {
    const result = new Map<string, string>();

    for (const description of descriptions) {
      const normalized = this.normalize(description);

      if (this.runtimeCache.has(normalized)) {
        result.set(description, this.runtimeCache.get(normalized)!);
        continue;
      }

      const mapped = CATEGORY_MAP[normalized];
      if (mapped) {
        result.set(description, mapped);
        this.runtimeCache.set(normalized, mapped);
        continue;
      }

      const byKeyword = await this.categoriesService.findByKeyword(normalized);
      if (byKeyword) {
        result.set(description, byKeyword.name);
        this.runtimeCache.set(normalized, byKeyword.name);
        continue;
      }

      const byScore = await this.categorizeByScore(normalized);
      result.set(description, byScore);
      this.runtimeCache.set(normalized, byScore);
    }

    return result;
  }

  private async categorizeByScore(description: string) {
    const categories = await this.categoriesService.findAll();
    const tokens = this.tokenizer.tokenize(description);

    let bestCategory: string = CATEGORIES.Other;
    let bestScore = 0;

    for (const category of categories) {
      const score = this.calculateScore(tokens, category.keywords);

      if (score > bestScore && score >= SIMILARITY_THRESHOLD) {
        bestScore = score;
        bestCategory = category.name;
      }
    }

    return bestCategory;
  }

  private calculateScore(tokens: string[], keywords: string[]): number {
    if (keywords.length === 0) return 0;

    let totalScore = 0;

    for (const token of tokens) {
      const stemmedToken = this.stemmer.stem(token);

      for (const keyword of keywords) {
        const stemmedKeyword = this.stemmer.stem(keyword);

        if (stemmedToken === stemmedKeyword) {
          totalScore += 1.0;
          continue;
        }

        const similarity = natural.JaroWinklerDistance(
          stemmedToken,
          stemmedKeyword,
        );

        if (similarity > totalScore) {
          totalScore = similarity;
        }
      }
    }

    return totalScore / Math.max(tokens.length, 1);
  }

  private normalize(description: string): string {
    return (
      description
        .toLowerCase()
        // eslint-disable-next-line no-useless-escape
        .split(/[\s\*\#\-\/\.]/)[0]
        .trim()
    );
  }
}
