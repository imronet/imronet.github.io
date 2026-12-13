/** Count valid files in input order, with type and size errors taking priority. */
export function validateDroppedFiles(files, { accept = "", maxSizeBytes = Infinity, maxFiles = Infinity } = {}) {
    const formats = accept.toLowerCase().split(",").map((format) => format.trim()).filter(Boolean);
    const accepted = [];
    const rejected = [];
    const capacity = Math.floor(maxFiles);
    for (const file of files) {
        const name = file.name.toLowerCase();
        const type = file.type.toLowerCase();
        const matches = formats.length === 0 || formats.some((format) => {
            if (format.startsWith(".")) {
                return name.endsWith(format);
            }
            return format.endsWith("/*") ? type.startsWith(format.slice(0, -1)) : type === format;
        });
        if (!matches) {
            rejected.push({ file, code: "INVALID_TYPE" });
        }
        else if (file.size > maxSizeBytes) {
            rejected.push({ file, code: "FILE_TOO_LARGE" });
        }
        else if (accepted.length >= capacity) {
            rejected.push({ file, code: "TOO_MANY_FILES" });
        }
        else {
            accepted.push(file);
        }
    }
    return { accepted, rejected };
}
//# sourceMappingURL=drop-files.js.map