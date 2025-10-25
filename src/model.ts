import mongoose from "mongoose";

export interface StringDocument extends mongoose.Document {
    length: number;
    value: string;
    isPalindrome: boolean;
    uniqueCharacters: string[];
    word_count: number;
    sha256_hash: string;
    character_frequency_map: Record<string, number>;
    created_at: Date;
}   


const stringSchema = new mongoose.Schema({
    length: {
        type: Number,
        required: true,
    },
    value: {
        type: String,
        required: true,
        unique: true,
    },
    isPalindrome: {
        type: Boolean,
        required: true,
    },
    uniqueCharacters: {
        type: [String],
        required: true,
    },
    word_count: {
        type: Number,
        required: true,
    },
    sha256_hash: {
        type: String,
        required: true,
        unique: true,
    },
    character_frequency_map:{
        type: mongoose.Schema.Types.Mixed,
        required: true,
    },
    created_at: {
        type: Date,
        default: Date.now,
    }
});


const StringModel = mongoose.model<StringDocument>("String", stringSchema);

export default StringModel;