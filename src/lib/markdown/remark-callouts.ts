interface MdNode {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
  };
}

const CALLOUT_LABELS: Record<string, string> = {
  note: '说明',
  tip: '建议',
  important: '要点',
  warning: '注意',
  caution: '风险',
};

const CALLOUT_ICON_PATHS: Record<string, string> = {
  note: 'M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM7.25 4.75a.75.75 0 1 1 1.5 0 .75.75 0 0 1-1.5 0ZM7.25 7.25h1.5v4h-1.5v-4Z',
  tip: 'M8 1.5a4.5 4.5 0 0 0-2.6 8.18c.35.26.6.66.6 1.1V11h4v-.22c0-.44.25-.84.6-1.1A4.5 4.5 0 0 0 8 1.5ZM6.5 12.25h3v1a1.5 1.5 0 0 1-3 0v-1Z',
  important: 'M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm-.75 3.25h1.5v4.5h-1.5v-4.5Zm0 5.75h1.5v1.5h-1.5v-1.5Z',
  warning: 'M7.14 2.15a1 1 0 0 1 1.72 0l5.6 9.8A1 1 0 0 1 13.6 13.5H2.4a1 1 0 0 1-.86-1.55l5.6-9.8ZM7.25 6v3.25h1.5V6h-1.5Zm0 4.5V12h1.5v-1.5h-1.5Z',
  caution: 'M5.25 1.75h5.5L14.25 5.25v5.5l-3.5 3.5h-5.5l-3.5-3.5v-5.5l3.5-3.5ZM7.25 5v4h1.5V5h-1.5Zm0 5.25v1.5h1.5v-1.5h-1.5Z',
};

const CALLOUT_REGEX = /^\[!(note|tip|important|warning|caution)\](?:[ \t]+([^\r\n]*))?(?:\r?\n([\s\S]*))?$/i;

function transformCallout(node: MdNode): void {
  if (node.type !== 'blockquote' || !node.children || node.children.length === 0) {
    return;
  }

  const first = node.children[0];
  if (first.type !== 'paragraph' || !first.children || first.children.length === 0) {
    return;
  }

  const head = first.children[0];
  if (head.type !== 'text' || typeof head.value !== 'string') {
    return;
  }

  const match = head.value.match(CALLOUT_REGEX);
  if (!match) {
    return;
  }

  const type = match[1].toLowerCase();
  const customTitle = match[2]?.trim();
  const restOfFirstText = match[3] ?? '';
  const titleText = customTitle || CALLOUT_LABELS[type] || '说明';

  const remainingInline: MdNode[] = [];
  if (restOfFirstText.length > 0) {
    remainingInline.push({ type: 'text', value: restOfFirstText });
  }
  for (let i = 1; i < first.children.length; i += 1) {
    remainingInline.push(first.children[i]);
  }

  const bodyChildren: MdNode[] = [];
  if (remainingInline.length > 0) {
    bodyChildren.push({ type: 'paragraph', children: remainingInline });
  }
  for (let i = 1; i < node.children.length; i += 1) {
    bodyChildren.push(node.children[i]);
  }

  node.type = 'callout';
  node.data = {
    hName: 'aside',
    hProperties: {
      className: ['callout', `callout-${type}`],
      role: type === 'warning' || type === 'caution' ? 'note' : undefined,
      'data-callout': type,
    },
  };
  node.children = [
    {
      type: 'calloutTitle',
      data: {
        hName: 'div',
        hProperties: { className: ['callout-title'] },
      },
      children: [
        {
          type: 'calloutIcon',
          data: {
            hName: 'svg',
            hProperties: {
              viewBox: '0 0 16 16',
              width: 15,
              height: 15,
              fill: 'currentColor',
              ariaHidden: 'true',
              className: ['callout-icon'],
            },
          },
          children: [
            {
              type: 'calloutPath',
              data: {
                hName: 'path',
                hProperties: { d: CALLOUT_ICON_PATHS[type] ?? CALLOUT_ICON_PATHS.note },
              },
            },
          ],
        },
        {
          type: 'calloutTitleText',
          data: { hName: 'span' },
          children: [{ type: 'text', value: titleText }],
        },
      ],
    },
    {
      type: 'calloutBody',
      data: {
        hName: 'div',
        hProperties: { className: ['callout-body'] },
      },
      children: bodyChildren,
    },
  ];
}

function walk(node: MdNode): void {
  transformCallout(node);
  if (!node.children) {
    return;
  }
  for (const child of node.children) {
    walk(child);
  }
}

export function remarkCallouts() {
  return (tree: MdNode) => {
    walk(tree);
  };
}
