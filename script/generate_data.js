const filterInfo = (data) => {
  const { name, weight, base_experience: baseXP } = data;
  const [hp, attack, defense, speed] = data.stats
    .toSpliced(3, 2)
    .map(({ base_stat }) => base_stat);
  const types = data.types.map(({ type }) => type.name);
  const image = data.sprites.other["official-artwork"]["front_default"];
  return { name, weight, baseXP, hp, attack, defense, speed, types, image };
};

const fetchPokemon = async (id) => {
  const url = `https://pokeapi.co/api/v2/pokemon/${id}`;
  const response = await fetch(url);
  const responseJson = await response.json();
  return filterInfo(responseJson);
};

const fetchAllPokemon = async (count) => {
  const pokemons = [];
  for (let id = 1; id <= count; id++) {
    pokemons.push(await fetchPokemon(id));
    console.clear();
    console.log("fetched:", id, "of", count);
  }
  return pokemons;
};

const main = async (count = 151) => {
  const pokemons = await fetchAllPokemon(Math.min(count,1025));
  await Deno.writeTextFile("script/pokemons.json", JSON.stringify(pokemons));
  console.log("done");
};

await main(parseInt(Deno.args[0]));
