import { verifyAgentsSnapshot } from './clo-140-agents-guard';

export default async function globalTeardown() {
    verifyAgentsSnapshot();
}
