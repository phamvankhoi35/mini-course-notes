import { v4 as uuidv4 } from 'uuid';

export function makePublicToken() {
    return uuidv4(); // simple unique token
}