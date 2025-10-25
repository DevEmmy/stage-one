import crypto from "crypto";
import { StringDocument } from "./model";
import { default as Repository } from "./repository";

interface StringProperties {
    length: number;
    is_palindrome: boolean;
    unique_characters: number;
    word_count: number;
    sha256_hash: string;
    character_frequency_map: Record<string, number>;
}

interface ParsedNaturalLanguageQuery {
    word_count?: number | undefined;
    is_palindrome?: boolean | undefined;
    min_length?: number | undefined;
    max_length?: number | undefined;
    contains_character?: string | undefined;
}

class StringService {
    private repository: Repository;

    constructor() {
        this.repository = new Repository();
    }

    private computeSHA256Hash(input: string): string {
        return crypto.createHash("sha256").update(input).digest("hex");
    }

    private isPalindrome(input: string): boolean {
        const cleaned = input.toLowerCase().replace(/[^a-z0-9]/g, "");
        return cleaned === cleaned.split("").reverse().join("");
    }

    private countUniqueCharacters(input: string): number {
        const uniqueChars = new Set(input);
        return uniqueChars.size;
    }

    private countWords(input: string): number {
        return input.trim().split(/\s+/).filter(word => word.length > 0).length;
    }

    private createCharacterFrequencyMap(input: string): Record<string, number> {
        const frequencyMap: Record<string, number> = {};
        for (const char of input) {
            frequencyMap[char] = (frequencyMap[char] || 0) + 1;
        }
        return frequencyMap;
    }

    public analyzeString(value: string): StringProperties {
        const sha256_hash = this.computeSHA256Hash(value);
        
        return {
            length: value.length,
            is_palindrome: this.isPalindrome(value),
            unique_characters: this.countUniqueCharacters(value),
            word_count: this.countWords(value),
            sha256_hash,
            character_frequency_map: this.createCharacterFrequencyMap(value)
        };
    }

    public async createString(value: string): Promise<StringDocument> {
        const existing = await this.repository.getOne(value);
        if (existing) {
            throw new Error("STRING_EXISTS");
        }

        const properties = this.analyzeString(value);
        
        const stringData: Partial<StringDocument> = {
            value,
            length: properties.length,
            isPalindrome: properties.is_palindrome,
            uniqueCharacters: Array.from(new Set(value)),
            word_count: properties.word_count,
            sha256_hash: properties.sha256_hash,
            character_frequency_map: properties.character_frequency_map,
        };

        return await this.repository.create(stringData);
    }

    public async getString(value: string): Promise<StringDocument | null> {
        return await this.repository.getOne(value);
    }

    public async getAllStrings(query: any): Promise<StringDocument[]> {
        return await this.repository.getAll(query);
    }

    public parseNaturalLanguageQuery(query: string): ParsedNaturalLanguageQuery {
        const lowerQuery = query.toLowerCase();
        const parsed: ParsedNaturalLanguageQuery = {};

        if (lowerQuery.includes("single word")) {
            parsed.word_count = 1;
        }

        if (lowerQuery.includes("palindrom")) {
            parsed.is_palindrome = true;
        }

        const lengthMatch = lowerQuery.match(/(?:longer than|greater than|more than|>)\s*(\d+)/);
        if (lengthMatch && lengthMatch[1]) {
            parsed.min_length = parseInt(lengthMatch[1]) + 1;
        }

        const lengthLessMatch = lowerQuery.match(/(?:shorter than|less than|<)\s*(\d+)/);
        if (lengthLessMatch && lengthLessMatch[1]) {
            parsed.max_length = parseInt(lengthLessMatch[1]) - 1;
        }

        const charMatch = lowerQuery.match(/contains?\s+(?:the\s+)?(?:letter\s+)?([a-z])/);
        if (charMatch && charMatch[1]) {
            parsed.contains_character = charMatch[1];
        }

        if (lowerQuery.includes("first vowel") || lowerQuery.includes("vowel")) {
            parsed.contains_character = "a";
        }

        return parsed;
    }

    public async getStringsByNaturalLanguage(query: string): Promise<StringDocument[]> {
        const parsedFilters = this.parseNaturalLanguageQuery(query);
        return await this.repository.getByNaturalLanguage(parsedFilters);
    }

    public async deleteString(value: string): Promise<any> {
        return await this.repository.deleteString(value);
    }
}

export default new StringService();

