# Indian Fonts Usage in DevHub

This document describes how to use the Telugu and Sanskrit fonts in the DevHub application.

## Available Fonts

DevHub includes the following fonts:

- **Inter**: Default sans-serif font for Latin text
- **Mandali**: Google font optimized for Telugu script
- **Tiro Devanagari Sanskrit**: Google font for Sanskrit, with its conjuncts
- **JetBrains Mono**: Monospace font for code snippets

## Using the Telugu Font (Mandali)

There are several ways to use the Telugu font in your components:

### 1. Using the TeluguText Component

The simplest way is to use the `TeluguText` component:

```tsx
import { TeluguText } from "@/components/ui/telugu-text";

export default function MyComponent() {
  return (
    <div>
      <h1>My Component</h1>
      <TeluguText>నమస్కారం (Hello)</TeluguText>
    </div>
  );
}
```

The `TeluguText` component accepts all standard HTML attributes for a `span` element, including `className` for additional styling.

### 2. Using the Tailwind CSS Class

You can also use the `font-telugu` Tailwind class directly:

```tsx
export default function MyComponent() {
  return (
    <div>
      <h1>My Component</h1>
      <p className="font-telugu">నమస్కారం (Hello)</p>
    </div>
  );
}
```

This approach gives you more flexibility in terms of HTML elements.

## Using the Sanskrit Font (Tiro Devanagari Sanskrit)

Use the `font-deva` class:

```tsx
export default function MyComponent() {
  return (
    <div>
      <h1>My Component</h1>
      <p className="font-deva">नमस्कारः (Hello in Sanskrit)</p>
    </div>
  );
}
```

The older `font-shobhika` class and the `ShobhikaText` component show the same font. They are named after Shobhika, which the app does not include. The font has one weight (400).

## When to Use Each Font

- **Mandali (Telugu Font)**: Best for Telugu content that doesn't need complex ligatures. Lighter weight.
- **Tiro Devanagari Sanskrit**: For Sanskrit and other Devanagari text. It has no Telugu letters.

## Example

Visit the Indian Fonts example page at [/examples/indian-fonts](/examples/indian-fonts) to see both fonts in action.

## Font Configuration

The fonts are configured in the following files:

- `src/lib/fonts.ts`: Font definitions and loading
- `tailwind.config.ts`: Tailwind configuration for font families
- `src/app/layout.tsx`: Application of font variables to the document
- `src/app/globals.css`: CSS utility classes

## Technical Details

- The Telugu font (Mandali) is loaded using Next.js's built-in Google Fonts integration
- The Sanskrit font (Tiro Devanagari Sanskrit) is loaded the same way
- Both fonts are set up with CSS variables that can be accessed via Tailwind CSS classes
