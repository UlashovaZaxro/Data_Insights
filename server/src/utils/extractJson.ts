export function extractJson(text: string) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
  
    if (start === -1 || end === -1) {
      throw new Error("No JSON found in AI response");
    }
  
    return JSON.parse(text.slice(start, end + 1));
  }
  