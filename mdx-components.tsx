import type { MDXComponents } from 'mdx/types';
import {
  Article, Columns, Compare, Diagram, Frame, Heading, Media, Panel, Pills, Quote, Section, Split, Stats, Subtitle,
} from '@/components/Article';
import { Animation } from '@/components/Animation';
import { Code } from '@/components/Code';
import { Picture } from '@/components/Picture';
import { Video } from '@/components/Video';
import { CaseStudy, Chapter, Inset, Lead, Numbers, Rows, Text, Wide } from '@/components/story/Story';

/** Everything a page written in MDX can use without importing it. */
export function useMDXComponents(): MDXComponents {
  return {
    h2: (props) => <h2 className="display-2" {...props} />,
    h3: (props) => <h3 className="heading-3" {...props} />,
    pre: Code,
    Animation, Article, Columns, Compare, Diagram, Frame, Heading, Media, Panel, Picture, Pills, Quote, Section, Split,
    Stats, Subtitle, Video,
    CaseStudy, Chapter, Inset, Lead, Numbers, Rows, Text, Wide,
  };
}
