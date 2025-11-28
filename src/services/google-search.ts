
import { config } from 'dotenv';
config({ path: '.env.local' });


type SearchHit = {
    title: string;
    link: string;
    snippet: string;
};
  
export async function performWebSearch(searchText: string): Promise<SearchHit[]> {
    const apiKey = process.env.GOOGLE_SEARCH_API_KEY;
    const searchEngineId = process.env.GOOGLE_CX;

    if (!apiKey || apiKey === "YOUR_API_KEY" || !searchEngineId || searchEngineId === "YOUR_CX_ID") {
        console.error("Google Search API key or CX not configured. Please check your .env.local file.");
        return [];
    }

    const requestUrl = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${searchEngineId}&q=${encodeURIComponent(
        searchText
    )}`;

    try {
        const response = await fetch(requestUrl);
        if (!response.ok) {
            const errorBody = await response.text();
            console.error(`Google Search API request failed with status ${response.status}: ${errorBody}`);
            throw new Error(`Google Search API request failed with status ${response.status}`);
        }
        const data = await response.json();
        
        if (!data.items) {
            return [];
        }

        return data.items.map((item: any) => ({
            title: item.title,
            link: item.link,
            snippet: item.snippet,
        }));

    } catch (error) {
        console.error("Error fetching Google Search results:", error);
        throw error;
    }
}
