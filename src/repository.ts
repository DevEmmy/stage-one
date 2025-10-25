import StringModel, { StringDocument } from "./model";

interface Query{
    isPalindrome?: boolean;
    min_length?: number;
    max_length?: number;
    word_count?: number;
    contains_character?: string;
}

class Repository{
    constructor(
        private readonly model = StringModel
    ){}

    async create(data: Partial<StringDocument>){
        let createdString = await new this.model(data).save()
        return createdString;
    }

    async getOne(value: string){
        let stringData = await this.model.findOne({value});
        return stringData
    }

    async getAll(query: Query){
        let stringData = await this.model.find({
            ...(query.isPalindrome && {isPalindrome: query.isPalindrome}),
            ...(query.min_length && {length: {$gte: query.min_length}}),
            ...(query.max_length && {length: {$lte: query.max_length}}),
            ...(query.word_count && {word_count: query.word_count}),
            ...(query.contains_character && {value: {$regex: query.contains_character}}),
        });
        return stringData;
    }

    async getByNaturalLanguage(query: any){
        const filter: any = {};
        
        if (query.is_palindrome !== undefined) {
            filter.isPalindrome = query.is_palindrome;
        }
        if (query.min_length !== undefined) {
            filter.length = { $gte: query.min_length };
        }
        if (query.max_length !== undefined) {
            filter.length = { ...filter.length, $lte: query.max_length };
        }
        if (query.word_count !== undefined) {
            filter.word_count = query.word_count;
        }
        if (query.contains_character !== undefined) {
            filter.value = { $regex: query.contains_character };
        }
        
        let stringData = await this.model.find(filter);
        return stringData;
    }

    async deleteString(value: string){
        let deletedString = await this.model.deleteOne({value});
        return deletedString;
    }
}

export default Repository;