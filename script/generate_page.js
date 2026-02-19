const mainTemplate = await Deno.readTextFile("script/index_template.html");
const cardTemplate = await Deno.readTextFile("script/card_template.html");
const typesTemplate = await Deno.readTextFile("script/type_template.html");

const capitalize = (string) => string[0].toUpperCase() + string.slice(1);

const createTypeComponent = (type) =>
  typesTemplate
    .replaceAll("<!-- type -->", type)
    .replace("<!-- Type -->", capitalize(type));

const createTypesComponent = (types) =>
  types.map((type) => createTypeComponent(type)).join("\n");

const createCardComponent = (pokemon) => {
  const { types, name, ...formattedInfo } = pokemon;
  formattedInfo.types = createTypesComponent(types);
  formattedInfo.name = capitalize(name);

    ;
  for (const key in formattedInfo) {
    cardComponent = cardComponent
      .replaceAll(`<!-- ${key} -->`, formattedInfo[key]);
  }
  return cardComponent;
};

const createPage = (pokemons, category) => {
  const cardsComponent = pokemons
    .map((pokemon) => createCardComponent(pokemon)).join("\n");

  return mainTemplate
    .replace(`type-${category}`, category)
    .replace(`<!-- cards -->`, cardsComponent);
};

const groupByType = (pokemons) => {
  const grouped = pokemons.reduce((grouped, pokemon) => {
    const types = pokemon.types;
    for (const type of types) {
      if (!(type in grouped)) grouped[type] = [];
      grouped[type].push(pokemon);
    }
    return grouped;
  }, {});
  return grouped;
};
const createPages = (pokemons, typeGrouped) => {
  const indexPage = createPage(pokemons, "all");
  const pages = [{ path: "index.html", page: indexPage }];

  for (const type in typeGrouped) {
    const page = createPage(typeGrouped[type], type);
    pages.push({ path: `${type}.html`, page });
  }
  return pages;
};

const writePages = async (pages) => {
  // console.log(pages);

  for (const { path, page } of pages) {
    await Deno.writeTextFile(path, page);
  }
};

const main = async (source = "script/pokemons.json") => {
  const pokemons = JSON.parse(await Deno.readTextFile(source));
  const typeGrouped = groupByType(pokemons);
  const pages = createPages(pokemons, typeGrouped);
  await writePages(pages);

  // await Deno.writeTextFile(target, indexPage);
};

await main(...Deno.args);
