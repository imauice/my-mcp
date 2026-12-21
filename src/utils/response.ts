export function textResponse(text: string) {
    return {
        content: [{
            type: 'text' as const,
            text
        }]
    };
}

export function jsonResponse(data: unknown) {
    return textResponse(JSON.stringify(data));
}

export function errorResponse(message: string) {
    return {
        isError: true,
        ...textResponse(message)
    };
}