import { metaBootloader } from './metaBootloader';
import { corePrinciples } from './corePrinciples';
import { storyContent } from './storyContent';
import { commandTags } from './commandTags';
import { stateMemoryRules } from './stateMemoryRules';

export const SYSTEM_RULES = `
${metaBootloader}

${corePrinciples}

${storyContent}

${commandTags}

${stateMemoryRules}
`;
