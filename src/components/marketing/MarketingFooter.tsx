import * as Arr from '@ts-fns/stdlib/array';
import type { FC, MouseEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

import { DiscordIcon, GitHubIcon, XIcon } from '../icons/BrandIcons';

interface FooterLinkGroup {
  links: readonly { label: string }[];
  title: string;
}

const FOOTER_LINK_GROUPS: readonly FooterLinkGroup[] = [
  {
    links: [{ label: 'Features' }, { label: 'Pricing' }, { label: 'Changelog' }],
    title: 'Product',
  },
  {
    links: [{ label: 'Documentation' }, { label: 'Contact' }, { label: 'FAQ' }],
    title: 'Support',
  },
  {
    links: [{ label: 'About' }, { label: 'Blog' }, { label: 'Privacy' }],
    title: 'Company',
  },
];

const preventNavigation = (event: MouseEvent) => {
  event.preventDefault();
};

export const MarketingFooter: FC = () => {
  // oxlint-disable-next-line react/purity -- The footer displays the current calendar year.
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t py-12">
      <div className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:grid-cols-4">
          {Arr.map(FOOTER_LINK_GROUPS, group => (
            <div className="flex flex-col gap-3" key={group.title}>
              <h4 className="text-sm font-semibold">{group.title}</h4>
              <ul className="flex flex-col gap-2">
                {Arr.map(group.links, link => (
                  <li key={link.label}>
                    <a
                      className="text-sm text-muted-foreground hover:text-foreground"
                      href="/"
                      onClick={preventNavigation}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold">Connect</h4>
            <div className="flex gap-1">
              <Button aria-label="GitHub" onClick={preventNavigation} size="icon-sm" variant="ghost">
                <GitHubIcon />
              </Button>
              <Button aria-label="Discord" onClick={preventNavigation} size="icon-sm" variant="ghost">
                <DiscordIcon />
              </Button>
              <Button aria-label="X" onClick={preventNavigation} size="icon-sm" variant="ghost">
                <XIcon />
              </Button>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        <p className="text-sm text-muted-foreground">&copy; {currentYear} D&D Encounter Runner. All rights reserved.</p>
      </div>
    </footer>
  );
};
