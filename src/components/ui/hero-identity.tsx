import { forwardRef, useImperativeHandle, useRef } from "react";

function HeroIdentityInner(
  props: { photo: string; shipAnchorRef: React.RefObject<HTMLSpanElement> },
  ref: React.Ref<HTMLImageElement>,
) {
  const imgRef = useRef<HTMLImageElement>(null);
  useImperativeHandle(ref, () => imgRef.current!);

  return (
    <div className="hero-identity">
      <div className="hero-identity-row">
        <div className="hero-photo-wrapper">
          <div className="hero-photo-clip">
            <img
              ref={imgRef}
              src={props.photo}
              alt="Portrait of Pranav Chaudhari"
              width={120}
              height={120}
              loading="eager"
              className="hero-portrait object-cover object-center"
            />
          </div>
          <span ref={props.shipAnchorRef} className="spacewalk-ship-anchor" aria-hidden="true" />
        </div>
        <h1 className="hero-name">Pranav Chaudhari</h1>
      </div>
    </div>
  );
}

export default forwardRef<
  HTMLImageElement,
  { photo: string; shipAnchorRef: React.RefObject<HTMLSpanElement> }
>(HeroIdentityInner);
