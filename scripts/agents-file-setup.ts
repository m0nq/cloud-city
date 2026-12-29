import { writeAgentsSnapshot } from './agents-file-guard';

export default async function globalSetup() {
    writeAgentsSnapshot();
}
