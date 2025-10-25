import { Request, Response } from "express";
import StringService from "./services";
import { StringDocument } from "./model";

class StringController {
    public async createString(req: Request, res: Response): Promise<void> {
        try {
            const { value } = req.body;

            if (!value) {
                res.status(400).json({
                    error: "Bad Request",
                    message: "Missing 'value' field in request body"
                });
                return;
            }

            if (typeof value !== "string") {
                res.status(422).json({
                    error: "Unprocessable Entity",
                    message: "Invalid data type for 'value' (must be string)"
                });
                return;
            }

            const stringData = await StringService.createString(value);

            const response = {
                id: stringData.sha256_hash,
                value: stringData.value,
                properties: {
                    length: stringData.length,
                    is_palindrome: stringData.isPalindrome,
                    unique_characters: stringData.uniqueCharacters.length,
                    word_count: stringData.word_count,
                    sha256_hash: stringData.sha256_hash,
                    character_frequency_map: stringData.character_frequency_map
                },
                created_at: stringData.created_at
            };

            res.status(201).json(response);
        } catch (error: any) {
            if (error.message === "STRING_EXISTS") {
                res.status(409).json({
                    error: "Conflict",
                    message: "String already exists in the system"
                });
            } else {
                res.status(500).json({
                    error: "Internal Server Error",
                    message: "An error occurred while processing your request"
                });
            }
        }
    }

    public async getString(req: Request, res: Response): Promise<void> {
        try {
            const { string_value } = req.params;

            if (!string_value) {
                res.status(400).json({
                    error: "Bad Request",
                    message: "Missing string_value parameter"
                });
                return;
            }

            const stringData = await StringService.getString(string_value);

            if (!stringData) {
                res.status(404).json({
                    error: "Not Found",
                    message: "String does not exist in the system"
                });
                return;
            }

            const response = {
                id: stringData.sha256_hash,
                value: stringData.value,
                properties: {
                    length: stringData.length,
                    is_palindrome: stringData.isPalindrome,
                    unique_characters: stringData.uniqueCharacters.length,
                    word_count: stringData.word_count,
                    sha256_hash: stringData.sha256_hash,
                    character_frequency_map: stringData.character_frequency_map
                },
                created_at: stringData.created_at
            };

            res.status(200).json(response);
        } catch (error) {
            res.status(500).json({
                error: "Internal Server Error",
                message: "An error occurred while processing your request"
            });
        }
    }

    public async getAllStrings(req: Request, res: Response): Promise<void> {
        try {
            const query: any = {};
            const filters_applied: any = {};

            if (req.query.is_palindrome !== undefined) {
                query.isPalindrome = req.query.is_palindrome === "true";
                filters_applied.is_palindrome = query.isPalindrome;
            }

            if (req.query.min_length !== undefined) {
                const minLength = parseInt(req.query.min_length as string);
                if (isNaN(minLength)) {
                    res.status(400).json({
                        error: "Bad Request",
                        message: "Invalid value for 'min_length' parameter"
                    });
                    return;
                }
                query.min_length = minLength;
                filters_applied.min_length = minLength;
            }

            if (req.query.max_length !== undefined) {
                const maxLength = parseInt(req.query.max_length as string);
                if (isNaN(maxLength)) {
                    res.status(400).json({
                        error: "Bad Request",
                        message: "Invalid value for 'max_length' parameter"
                    });
                    return;
                }
                query.max_length = maxLength;
                filters_applied.max_length = maxLength;
            }

            if (req.query.word_count !== undefined) {
                const wordCount = parseInt(req.query.word_count as string);
                if (isNaN(wordCount)) {
                    res.status(400).json({
                        error: "Bad Request",
                        message: "Invalid value for 'word_count' parameter"
                    });
                    return;
                }
                query.word_count = wordCount;
                filters_applied.word_count = wordCount;
            }

            if (req.query.contains_character !== undefined) {
                const char = req.query.contains_character as string;
                if (char.length !== 1) {
                    res.status(400).json({
                        error: "Bad Request",
                        message: "Invalid value for 'contains_character' parameter (must be a single character)"
                    });
                    return;
                }
                query.contains_character = char;
                filters_applied.contains_character = char;
            }

            const strings = await StringService.getAllStrings(query);

            const response = {
                data: strings.map((stringData: StringDocument) => ({
                    id: stringData.sha256_hash,
                    value: stringData.value,
                    properties: {
                        length: stringData.length,
                        is_palindrome: stringData.isPalindrome,
                        unique_characters: stringData.uniqueCharacters.length,
                        word_count: stringData.word_count,
                        sha256_hash: stringData.sha256_hash,
                        character_frequency_map: stringData.character_frequency_map
                    },
                    created_at: stringData.created_at
                })),
                count: strings.length,
                filters_applied
            };

            res.status(200).json(response);
        } catch (error) {
            res.status(500).json({
                error: "Internal Server Error",
                message: "An error occurred while processing your request"
            });
        }
    }

    public async filterByNaturalLanguage(req: Request, res: Response): Promise<void> {
        try {
            const { query } = req.query;

            if (!query || typeof query !== "string") {
                res.status(400).json({
                    error: "Bad Request",
                    message: "Missing or invalid 'query' parameter"
                });
                return;
            }

            const parsedFilters = StringService.parseNaturalLanguageQuery(query);
            
            if (parsedFilters.min_length && parsedFilters.max_length && parsedFilters.min_length > parsedFilters.max_length) {
                res.status(422).json({
                    error: "Unprocessable Entity",
                    message: "Query parsed but resulted in conflicting filters (min_length > max_length)"
                });
                return;
            }

            const strings = await StringService.getStringsByNaturalLanguage(query);

            const response = {
                data: strings.map((stringData: StringDocument) => ({
                    id: stringData.sha256_hash,
                    value: stringData.value,
                    properties: {
                        length: stringData.length,
                        is_palindrome: stringData.isPalindrome,
                        unique_characters: stringData.uniqueCharacters.length,
                        word_count: stringData.word_count,
                        sha256_hash: stringData.sha256_hash,
                        character_frequency_map: stringData.character_frequency_map
                    },
                    created_at: stringData.created_at
                })),
                count: strings.length,
                interpreted_query: {
                    original: query,
                    parsed_filters: parsedFilters
                }
            };

            res.status(200).json(response);
        } catch (error) {
            res.status(500).json({
                error: "Internal Server Error",
                message: "An error occurred while processing your request"
            });
        }
    }

    public async deleteString(req: Request, res: Response): Promise<void> {
        try {
            const { string_value } = req.params;

            if (!string_value) {
                res.status(400).json({
                    error: "Bad Request",
                    message: "Missing string_value parameter"
                });
                return;
            }

            const stringData = await StringService.getString(string_value);
            if (!stringData) {
                res.status(404).json({
                    error: "Not Found",
                    message: "String does not exist in the system"
                });
                return;
            }

            await StringService.deleteString(string_value);
            res.status(204).send();
        } catch (error) {
            res.status(500).json({
                error: "Internal Server Error",
                message: "An error occurred while processing your request"
            });
        }
    }
}

export default new StringController();

