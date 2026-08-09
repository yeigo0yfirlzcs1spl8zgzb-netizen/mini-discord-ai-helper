import Exa, { type AnswerResponse, type SearchResponse } from "exa-js"

export class ExaAPI {
    protected exa: Exa

    constructor() {
        this.exa = new Exa(process.env.EXA_API_KEY)
    }

    async search(data: {
        query: string,
        numResults?: number,
    }): Promise<SearchResponse<{ highlights: true }>> {
        return this.exa.search(data.query, {
            type: "auto",
            numResults: data.numResults ?? 5,
            contents: { highlights: true },
        })
    }

    async urlContext(data: {
        urls: string[],
    }): Promise<SearchResponse<{ highlights: true; summary: true }>> {
        return this.exa.getContents(data.urls, {
            highlights: true,
            summary: true,
        })
    }

    async answer(data: {
        question: string,
    }): Promise<AnswerResponse> {
        return this.exa.answer(data.question)
    }
}