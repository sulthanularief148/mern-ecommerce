import { File, Paths } from 'expo-file-system';

// Small notes the app keeps on the phone, one JSON file each.
export function readNote(name, fallback) {
    try {
        const file = new File(Paths.document, `${name}.json`);
        return file.exists ? JSON.parse(file.textSync()) ?? fallback : fallback;
    } catch {
        return fallback;
    }
}

export function writeNote(name, value) {
    try {
        const file = new File(Paths.document, `${name}.json`);
        file.create({ overwrite: true });
        file.writeSync(JSON.stringify(value));
    } catch {
        // Phone storage full: the app still works, it just won't remember.
    }
}
