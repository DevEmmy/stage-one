# String Analyzer API

A RESTful API service that analyzes strings and stores their computed properties. This service computes various properties for each analyzed string including length, palindrome detection, unique character count, word count, SHA-256 hash, and character frequency mapping.

## Features

- **String Analysis**: Computes multiple properties for any input string
- **SHA-256 Hashing**: Generates unique identifiers using SHA-256 hashing
- **Palindrome Detection**: Case-insensitive palindrome checking
- **Character Frequency Mapping**: Tracks occurrence of each character
- **Natural Language Filtering**: Query strings using natural language
- **Rate Limiting**: Built-in protection against excessive requests
- **Comprehensive Filtering**: Multiple query parameters for advanced filtering

## API Endpoints

### 1. Create/Analyze String
```
POST /strings
Content-Type: application/json

Request Body:
{
  "value": "string to analyze"
}
```

### 2. Get Specific String
```
GET /strings/{string_value}
```

### 3. Get All Strings with Filtering
```
GET /strings?is_palindrome=true&min_length=5&max_length=20&word_count=2&contains_character=a
```

### 4. Natural Language Filtering
```
GET /strings/filter-by-natural-language?query=all%20single%20word%20palindromic%20strings
```

### 5. Delete String
```
DELETE /strings/{string_value}
```

## Prerequisites

- **Node.js**: v14.x or higher
- **npm**: v6.x or higher
- **MongoDB**: v4.x or higher (local or remote instance)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd stage-one
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/string-analyzer
```

### Environment Variables Explanation

- **PORT**: The port number on which the server will run (default: 3000)
- **MONGODB_URI**: MongoDB connection string for your database

## Running Locally

1. **Start MongoDB**
   
   Make sure MongoDB is running on your system. If using Docker:
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

2. **Set up environment variables**
   
   Create a `.env` file with your configuration (see Environment Variables section above)

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Verify the server is running**
   
   You should see the following message:
   ```
   Connected to MongoDB
   Server is running on port 3000
   ```

## Project Structure

```
stage-one/
├── configs/
│   └── db.ts                 # Database configuration
├── src/
│   ├── controller.ts         # Request handlers
│   ├── model.ts             # Mongoose schema and interface
│   ├── repository.ts        # Database operations
│   └── services.ts          # Business logic
├── index.ts                 # Application entry point
├── package.json             # Dependencies and scripts
├── tsconfig.json            # TypeScript configuration
└── README.md               # This file
```

## Dependencies

### Production Dependencies

- **express**: ^5.1.0 - Web framework for Node.js
- **mongoose**: ^8.19.2 - MongoDB object modeling tool
- **dotenv**: ^17.2.3 - Environment variable management
- **cors**: ^2.8.5 - Cross-Origin Resource Sharing middleware
- **express-rate-limit**: ^8.1.0 - Rate limiting middleware
- **morgan**: ^1.10.1 - HTTP request logger
- **axios**: ^1.12.2 - HTTP client library

### Development Dependencies

- **ts-node**: ^10.9.2 - TypeScript execution for Node.js
- **@types/express**: ^5.0.4 - TypeScript definitions for Express
- **@types/mongoose**: ^5.11.96 - TypeScript definitions for Mongoose
- **@types/morgan**: ^1.9.10 - TypeScript definitions for Morgan
- **@types/cors**: ^2.8.19 - TypeScript definitions for CORS
- **@types/dotenv**: ^6.1.1 - TypeScript definitions for dotenv

## API Response Examples

### Create String Response
```json
{
  "id": "sha256_hash_value",
  "value": "string to analyze",
  "properties": {
    "length": 16,
    "is_palindrome": false,
    "unique_characters": 12,
    "word_count": 3,
    "sha256_hash": "abc123...",
    "character_frequency_map": {
      "s": 2,
      "t": 3,
      "r": 2
    }
  },
  "created_at": "2025-08-27T10:00:00Z"
}
```

### Filtered Strings Response
```json
{
  "data": [
    {
      "id": "hash1",
      "value": "string1",
      "properties": { /* ... */ },
      "created_at": "2025-08-27T10:00:00Z"
    }
  ],
  "count": 15,
  "filters_applied": {
    "is_palindrome": true,
    "min_length": 5,
    "max_length": 20
  }
}
```

## Testing the API

You can test the API using curl, Postman, or any HTTP client:

### Create a String
```bash
curl -X POST http://localhost:3000/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "Hello World"}'
```

### Get All Strings
```bash
curl http://localhost:3000/strings
```

### Natural Language Query
```bash
curl "http://localhost:3000/strings/filter-by-natural-language?query=all%20single%20word%20palindromic%20strings"
```

## Rate Limiting

The API implements rate limiting to prevent abuse:
- **Window**: 15 minutes
- **Max Requests**: 100 requests per window
- **Status Code**: 429 (Too Many Requests)

## Error Handling

The API returns appropriate HTTP status codes:
- **200**: Success
- **201**: Created
- **204**: No Content
- **400**: Bad Request
- **404**: Not Found
- **409**: Conflict
- **422**: Unprocessable Entity
- **429**: Too Many Requests
- **500**: Internal Server Error

## License

ISC

## Author

HNG Stage One Project

