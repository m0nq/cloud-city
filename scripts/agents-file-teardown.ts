import { verifyAgentsSnapshot } from './agents-file-guard';

export default async function globalTeardown() {
    verifyAgentsSnapshot();
}
