import Page, { metadata as page } from '@/content/work/homebook.mdx';
import { shareHome } from '@/lib/share';

// Its own cover shows street addresses, so it has no share picture until there's a new one.
export const metadata = shareHome(page);
export default Page;
