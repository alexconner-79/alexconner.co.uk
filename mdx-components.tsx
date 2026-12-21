import type { MDXComponents } from 'mdx/types';
import { Article, Columns, Diagram, Frame, Media, Quote, Section, Stats } from '@/components/Article';
import { Picture } from '@/components/Picture';
import { Video } from '@/components/Video';

/** Everything a page written in MDX can use without importing it. */
export function useMDXComponents(): MDXComponents {
  return {
    h2: (props) => <h2 className="display-2" {...props} />,
    h3: (props) => <h3 className="heading-3" {...props} />,
    Article, Columns, Diagram, Frame, Media, Picture, Quote, Section, Stats, Video,
  };
}
