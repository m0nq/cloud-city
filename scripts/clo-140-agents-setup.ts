import { writeAgentsSnapshot } from './clo-140-agents-guard';

export default async function globalSetup() {
    writeAgentsSnapshot();
}
