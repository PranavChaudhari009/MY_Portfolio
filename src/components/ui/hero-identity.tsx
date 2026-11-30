export default function HeroIdentity({ photo }: { photo: string }) {
  return (
    <div className="hero-identity">
      <div className="hero-identity-row">
        <img
          src={photo}
          alt="Portrait of Pranav Chaudhari"
          width={120}
          height={120}
          loading="eager"
          className="hero-portrait border border-border object-cover object-center"
        />
        <h1 className="hero-name">Pranav Chaudhari</h1>
      </div>
    </div>
  );
}
