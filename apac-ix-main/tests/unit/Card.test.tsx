import React from 'react';
import { render, screen } from '@testing-library/react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../../components/ui/card';
import '@testing-library/jest-dom';

describe('Card', () => {
  it('renders with default props', () => {
    render(<Card>Card content</Card>);

    const card = screen.getByText('Card content');
    expect(card).toBeInTheDocument();
    expect(card).toHaveClass(
      'rounded-lg',
      'border',
      'bg-card',
      'text-card-foreground',
      'shadow-sm',
    );
  });

  it('applies custom className', () => {
    render(<Card className='custom-class'>Card content</Card>);

    const card = screen.getByText('Card content');
    expect(card).toHaveClass('custom-class');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Card ref={ref}>Card content</Card>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('passes through HTML div attributes', () => {
    render(
      <Card data-testid='card' role='region'>
        Card content
      </Card>,
    );

    const card = screen.getByTestId('card');
    expect(card).toHaveAttribute('role', 'region');
  });
});

describe('CardHeader', () => {
  it('renders with default props', () => {
    render(<CardHeader>Header content</CardHeader>);

    const header = screen.getByText('Header content');
    expect(header).toBeInTheDocument();
    expect(header).toHaveClass('flex', 'flex-col', 'space-y-1.5', 'p-6');
  });

  it('applies custom className', () => {
    render(<CardHeader className='custom-header'>Header content</CardHeader>);

    const header = screen.getByText('Header content');
    expect(header).toHaveClass('custom-header');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<CardHeader ref={ref}>Header content</CardHeader>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe('CardTitle', () => {
  it('renders with default props', () => {
    render(<CardTitle>Card Title</CardTitle>);

    const title = screen.getByRole('heading', { level: 3 });
    expect(title).toBeInTheDocument();
    expect(title).toHaveTextContent('Card Title');
    expect(title).toHaveClass(
      'text-2xl',
      'font-semibold',
      'leading-none',
      'tracking-tight',
    );
  });

  it('applies custom className', () => {
    render(<CardTitle className='custom-title'>Card Title</CardTitle>);

    const title = screen.getByRole('heading', { level: 3 });
    expect(title).toHaveClass('custom-title');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLHeadingElement>();
    render(<CardTitle ref={ref}>Card Title</CardTitle>);

    expect(ref.current).toBeInstanceOf(HTMLHeadingElement);
  });

  it('passes through HTML heading attributes', () => {
    render(
      <CardTitle id='title' data-testid='card-title'>
        Card Title
      </CardTitle>,
    );

    const title = screen.getByTestId('card-title');
    expect(title).toHaveAttribute('id', 'title');
  });
});

describe('CardDescription', () => {
  it('renders with default props', () => {
    render(<CardDescription>Card description</CardDescription>);

    const description = screen.getByText('Card description');
    expect(description).toBeInTheDocument();
    expect(description).toHaveClass('text-sm', 'text-muted-foreground');
  });

  it('applies custom className', () => {
    render(
      <CardDescription className='custom-description'>
        Card description
      </CardDescription>,
    );

    const description = screen.getByText('Card description');
    expect(description).toHaveClass('custom-description');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLParagraphElement>();
    render(<CardDescription ref={ref}>Card description</CardDescription>);

    expect(ref.current).toBeInstanceOf(HTMLParagraphElement);
  });
});

describe('CardContent', () => {
  it('renders with default props', () => {
    render(<CardContent>Card content</CardContent>);

    const content = screen.getByText('Card content');
    expect(content).toBeInTheDocument();
    expect(content).toHaveClass('p-6', 'pt-0');
  });

  it('applies custom className', () => {
    render(<CardContent className='custom-content'>Card content</CardContent>);

    const content = screen.getByText('Card content');
    expect(content).toHaveClass('custom-content');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<CardContent ref={ref}>Card content</CardContent>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe('CardFooter', () => {
  it('renders with default props', () => {
    render(<CardFooter>Footer content</CardFooter>);

    const footer = screen.getByText('Footer content');
    expect(footer).toBeInTheDocument();
    expect(footer).toHaveClass('flex', 'items-center', 'p-6', 'pt-0');
  });

  it('applies custom className', () => {
    render(<CardFooter className='custom-footer'>Footer content</CardFooter>);

    const footer = screen.getByText('Footer content');
    expect(footer).toHaveClass('custom-footer');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<CardFooter ref={ref}>Footer content</CardFooter>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe('Card composition', () => {
  it('renders complete card structure', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Test Card</CardTitle>
          <CardDescription>This is a test card description</CardDescription>
        </CardHeader>
        <CardContent>
          <p>This is the card content</p>
        </CardContent>
        <CardFooter>
          <button>Action</button>
        </CardFooter>
      </Card>,
    );

    expect(
      screen.getByRole('heading', { name: 'Test Card' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('This is a test card description'),
    ).toBeInTheDocument();
    expect(screen.getByText('This is the card content')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
  });
});
