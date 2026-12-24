# Personal Knowledge AI Assistant

An AI-powered document question-answering application built using Java, Spring Boot, React, and Retrieval-Augmented Generation (RAG).

## Problem Statement
Searching through multiple PDF documents manually is time-consuming. This application allows users to upload PDF files and ask questions in natural language.

## Key Features
- PDF document upload and management
- Automatic PDF text extraction and chunking
- AI-powered document question answering
- Semantic search using embeddings
- Context-based answers using RAG
- Source document references

## Technology Stack

**Frontend:** React, TypeScript

**Backend:** Java, Spring Boot, Spring AI

**AI:** Google Gemini API, Gemini Embeddings

**Databases:** MySQL, ChromaDB

**Tools:** Docker, Maven, Git, Postman

## RAG Workflow
1. Upload a PDF.
2. Extract text and divide it into chunks.
3. Generate embeddings using Gemini.
4. Store chunks and embeddings in ChromaDB.
5. Store document metadata in MySQL.
6. Convert the user's question into an embedding.
7. Retrieve relevant chunks using semantic search.
8. Generate an answer using Gemini with the retrieved context.

## Architecture
React Frontend → Spring Boot Backend → Gemini AI + MySQL + ChromaDB

## Project Status
Developed as a practical Java Backend and Generative AI project.
