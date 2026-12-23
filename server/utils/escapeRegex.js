// Stops search text from being treated as a regular expression
export default (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');