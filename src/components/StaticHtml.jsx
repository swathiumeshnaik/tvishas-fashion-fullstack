
// Renders the original page copy (extracted verbatim from the Muse export)
// and swaps <!--SLOT:name--> markers for live React components.
export default function StaticHtml({html,slots={}}){
  const parts=html.split(/<!--SLOT:([a-zA-Z]+)-->/);
  return <>{parts.map((part,i)=> i%2===1
    ? <span key={i} style={{display:'contents'}}>{slots[part]||null}</span>
    : <span key={i} style={{display:'contents'}} dangerouslySetInnerHTML={{__html:part}}/>)}</>;
}
