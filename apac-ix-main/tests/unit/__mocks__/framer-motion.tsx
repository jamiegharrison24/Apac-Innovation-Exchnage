// tests/unit/__mocks__/framer-motion.tsx
import React from 'react';

const createMock =
  (tag: keyof JSX.IntrinsicElements) =>
  ({ children, ...props }: any) =>
    React.createElement(tag, props, children);

export const motion = {
  div: createMock('div'),
  span: createMock('span'),
  button: createMock('button'),
  section: createMock('section'),
  article: createMock('article'),
  header: createMock('header'),
  footer: createMock('footer'),
  main: createMock('main'),
  nav: createMock('nav'),
  aside: createMock('aside'),
  h1: createMock('h1'),
  h2: createMock('h2'),
  h3: createMock('h3'),
  h4: createMock('h4'),
  h5: createMock('h5'),
  h6: createMock('h6'),
  p: createMock('p'),
  a: createMock('a'),
  ul: createMock('ul'),
  li: createMock('li'),
  form: createMock('form'),
  input: createMock('input'),
  textarea: createMock('textarea'),
  select: createMock('select'),
  label: createMock('label'),
  svg: createMock('svg'),
  path: createMock('path'),
};

export const AnimatePresence = ({
  children,
}: {
  children: React.ReactNode;
}) => <>{children}</>;
