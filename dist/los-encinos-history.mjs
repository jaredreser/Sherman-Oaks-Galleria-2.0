const sources = Object.freeze([
  Object.freeze({
    label: 'Fernandeño Tataviam Band of Mission Indians: Siutcanga',
    url: 'https://www.tataviam-nsn.us/community/places-to-visit/los-encinos-state-historic-park/'
  }),
  Object.freeze({
    label: 'California Office of Historic Preservation: Landmark 689',
    url: 'https://ohp.parks.ca.gov/listedresources/Detail/689'
  }),
  Object.freeze({
    label: 'California State Parks: Los Encinos State Historic Park',
    url: 'https://www.parks.ca.gov/?page_id=619'
  })
]);

export const losEncinosStory = Object.freeze({
  id: 'los-encinos-history',
  title: 'Los Encinos State Historic Park',
  connection: 'Siutcanga, spring and rancho',
  body: 'The spring here sustained the Native village of Siutcanga, “place of the oaks,” for thousands of years. The Fernandeño Tataviam Band of Mission Indians maintains ancestral ties to this place. Native families received Rancho Encino under Mexican rule before losing the land in the American period. Vicente de la Osa built the long adobe residence in 1849. Eugene Garnier added the two-story limestone building in 1872 and the spring-fed pond in 1874. Cattle, sheep, farming, and travelers along the route now called Ventura Boulevard shaped the rancho. The surviving adobe, stone buildings, and water preserve an enduring connection to the San Fernando Valley’s past.',
  sources,
  source: sources[0]
});
