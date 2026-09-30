// Shared shapes for page copy.
//
// Two kinds of flagged content exist on this site:
//
//   needsSource: true        a figure that must carry a named source and a
//                            working link before it can appear.
//   needsConfirmation: true  a statement Sophia has not yet agreed to.
//
// Every flagged item has its own `show` switch, and every switch starts as
// false. The words around a flagged item are written so they still read
// naturally while it is hidden.

export type Source = {
  /** The publisher and title, e.g. "Westminster City Council, election results 2026". */
  name: string;
  /** A working link to the source. */
  url: string;
};

export type SourcedFigure = {
  needsSource: true;
  /** Turn on only once `source.name` and `source.url` are filled in. */
  show: boolean;
  text: string;
  source: Source;
};

export type ConfirmableLine = {
  needsConfirmation: true;
  /** Turn on only once Sophia has agreed to this statement. */
  show: boolean;
  text: string;
};

export type LinkAction = { label: string; to: string };

export type Section = {
  /** Small tracked label above the heading. */
  label: string;
  heading: string;
};

/** A sourced figure is shown only when switched on AND its source is complete. */
export function isFigureShown(figure: SourcedFigure): boolean {
  return figure.show && figure.source.name.trim() !== "" && figure.source.url.trim() !== "";
}

export function isLineShown(line: ConfirmableLine): boolean {
  return line.show && line.text.trim() !== "";
}
