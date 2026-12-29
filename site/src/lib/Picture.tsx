import { type Ref, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { paint } from './pictures';

interface Props {
  src: string;
  alt?: string;
  className?: string;
  /** Size of the file, for the room it takes before it comes. */
  width?: number;
  height?: number;
  /** One of many small ones: it stays an <img>, as every canvas is a layer of its own to put together on each frame. */
  small?: boolean;
  /** The page does not wait for this one. */
  later?: boolean;
  ref?: Ref<HTMLElement>;
}

/**
 * A picture on a canvas. The browser throws the pixels of an <img> away when it is out of sight and unpacks them again in
 * the middle of a scroll, up to a third of a second for a large one; a canvas is unpacked once and stays in video memory.
 */
export function Picture({ src, alt = '', className = '', width, height, small = false, later = false, ref }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const plain = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  useImperativeHandle(ref, () => (canvas.current ?? plain.current)!, [failed]);
  useEffect(() => {
    const el = small ? plain.current : canvas.current;
    return el ? paint(src, el, later, () => setFailed(!small)) : undefined;
  }, [src, small, later]);
  if (small || failed) return <img ref={plain} className={`pic ${className}`} src={failed ? src : undefined} alt={alt} width={width} height={height} draggable={false} />;
  return <canvas ref={canvas} className={`pic ${className}`} width={width} height={height} {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })} />;
}
