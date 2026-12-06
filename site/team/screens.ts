import { WORK_SCREENS } from './screens/work.meta';
import { SELL_SCREENS } from './screens/sell.meta';
import { DELIVER_SCREENS } from './screens/deliver.meta';
import { MONEY_SCREENS } from './screens/money.meta';
import { SUPPORT_SCREENS } from './screens/support.meta';
import type { TeamScreen } from './people';

/** Every team screen, in menu order, for the jump menu, the design board and the flows. */
export const TEAM_SCREENS: TeamScreen[] = [...WORK_SCREENS, ...SELL_SCREENS, ...DELIVER_SCREENS, ...MONEY_SCREENS, ...SUPPORT_SCREENS];
