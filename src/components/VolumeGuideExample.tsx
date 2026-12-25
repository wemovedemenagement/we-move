export function VolumeGuideExample() {
  return <div className="volume-guide-example" aria-labelledby="volume-example-title">
    <p className="eyebrow">APPLIQUER LA MÉTHODE</p>
    <h3 id="volume-example-title">Un meuble et dix cartons : un exemple en m³</h3>
    <p>Les dimensions ci-dessous sont un exemple de calcul géométrique. Mesurez vos propres biens : ces valeurs ne correspondent pas aux volumes indicatifs du catalogue.</p>
    <table>
      <caption>Volumes extérieurs calculés à partir de mesures en mètres</caption>
      <thead><tr><th scope="col">Élément et calcul</th><th scope="col">Volume</th></tr></thead>
      <tbody>
        <tr><th scope="row">Un meuble rectangulaire<small>2 × 0,60 × 0,80 m</small></th><td>0,96 m³</td></tr>
        <tr><th scope="row">Dix cartons de 40 × 30 × 30 cm<small>10 × 0,40 × 0,30 × 0,30 m</small></th><td>0,36 m³</td></tr>
      </tbody>
      <tfoot><tr><th scope="row">Somme des volumes extérieurs</th><td>1,32 m³</td></tr></tfoot>
    </table>
    <p>Ce total ne définit ni un volume de camion à réserver, ni un prix. La configuration de transport, les protections et l’organisation du chargement restent à examiner.</p>
  </div>;
}
