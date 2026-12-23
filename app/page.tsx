import { gift, config } from "../lib/gift";
import Envelope from "../components/Envelope";
import NoteMaker from "../components/NoteMaker";
import ShareButton from "../components/ShareButton";

export default function Page() {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">{config.seriesName}</p>
          <h1 className="fx-fade-rise">{gift.name}</h1>
          <p className="lead fx-fade-rise" style={{ ["--i" as string]: 1 }}>
            Pick who the note is for, the tone and the kind of gift you received. Get a note that sounds like you in seconds, then make it yours and send it.
          </p>
        </div>
        <div className="hero-art fx-fade-rise" style={{ ["--i" as string]: 2 }}><Envelope /></div>
      </section>
      <NoteMaker />
      <ShareButton title={gift.name} />
    </>
  );
}
