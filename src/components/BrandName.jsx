const BRANDS = {
  'Chini mini': ['Chini', 'mini'],
  'Seregu': ['Seregu', ''],
  'Reshme': ['Reshme', ''],
  'Chinni': ['Chinni', ''],
  'Noolu': ['Noolu', ''],
  'Chiguru': ['Chiguru', ''],
  'Sanchi': ['Sanchi', ''],
  'Gruha': ['Gruha', ''],
};

export function BrandName({ name }) {
  const [first, suffix] = BRANDS[name] || [name, ''];
  return (
    <span className="brand-name">
      {first}
      {suffix && <> <span className="brand-suffix">{suffix}</span></>}
    </span>
  );
}

export function BrandText({ text }) {
  const parts = String(text).split(/(Chini mini|Seregu|Reshme|Chinni|Noolu|Chiguru|Sanchi|Gruha)/g);
  return <>{parts.map((part, i) => BRANDS[part]
    ? <BrandName key={i} name={part} />
    : part)}</>;
}
