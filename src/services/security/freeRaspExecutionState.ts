import { consoleLogDev } from '@/src/utils/consoleLogDev';

import { stopFreeRaspBootstrapWatchdog, clearBootstrapFailureBlock } from './freeRaspBootstrapGuard';
import { freeRaspBootstrapState } from './freeRaspBootstrapState';

export const freeRaspExecutionStateActions = {
  allChecksFinished: () => {
    freeRaspBootstrapState.markAllChecksFinished();
    consoleLogDev('[freeRASP] Initial security checks finished');

    if (freeRaspBootstrapState.isReady()) {
      clearBootstrapFailureBlock();
      stopFreeRaspBootstrapWatchdog();
    }
  },
};
