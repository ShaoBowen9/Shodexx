import React from "react";
import {useEffect, useState} from "react";

function Search() {
    const URL = "https://pokeapi.co/api/v2/pokemon/ditto";
    const SMOGONURL = "https://pkmn.github.io/smogon/data/stats";
    const [name, setName] = useState("pikachu");
    const [type, setType] = useState<any[]>(["electric"]);
    const [numBattles, setNumBattles] = useState(0);
    const [statCoverage, setStatCoverage] = useState("");

    async function fetchData() {
        try {
            // @ts-ignore
            const pokemonName = document.getElementById("name").value.toLowerCase();
            //Spaces must be replaced with dashes due to the json's formatting
            const result = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName.replaceAll(' ', '-')}`);
            const resultSmogon = await fetch(`https://pkmn.github.io/smogon/data/stats/gen9ou.json`);

            const tmpType: React.SetStateAction<any[]> = []; //Pokemon can have 2 types

            //pokeapi data
            result.json().then(json => {
                //console.log("PokeAPI data");
                //console.log(json); debug

                setName(json.name);
                for (let i = 0; i < json.types.length; i++) {
                    console.log(json.types[i].type.name);
                    tmpType.push(json.types[i].type.name);
                }
                setType(tmpType);
            })

            //smogon data
            resultSmogon.json().then(json => {
                //console.log("Smogon Data");
                //console.log(json); debugging

                setNumBattles(Math.round(json.pokemon[capitalizeFirstLetter(pokemonName)].usage.raw * json.battles));
                setStatCoverage(findPopularSpread(json.pokemon[capitalizeFirstLetter(pokemonName)].spreads))
            })

        } catch (error) {
            console.error(error);
        }
    }
    function findPopularSpread(map: Map<string, number>):string {
        //Key is the stat spread, value is the percentage of usage
        let maxValue:number = -Infinity;
        let maxKey:string = "";
        for(const [key, value] of Object.entries(map)) {
            if (value > maxValue) {
                maxValue = value;
                maxKey = key;
            }
        }
        return maxKey;
    }

    function capitalizeFirstLetter(str:string) {
        //Capitalize letters for api call
        return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    }

    useEffect(() => {
        console.log("Updated type:", type);
        console.log("Updated usage:", numBattles);
        console.log("Updated stat:", statCoverage);
    }, [type]);

    //------------------Pokemon Classes------------------
    class Pokemon{
        type:string[] = ["electric",""];
        species:string = "pikachu"
        constructor(type:string[], species:string) {
            this.type = type;
            this.species = species;
        }
    }

    class PartyPokemon extends Pokemon {
        slot:number = -1;
        numBattles:number;
        statCoverage:string;
        recommendedUse:string;
        constructor(type:string[], species:string, slot:number, numBattles:number, statCoverage:string) {
            super(type,species);
            this.slot = slot;
            this.numBattles = numBattles;
            this.statCoverage = statCoverage;
            this.recommendedUse = this.calculateRecommendedUse();
        }

        calculateRecommendedUse():string{
            return "";
        }
    }

    const [party, setParty] = useState<any[]>([]);

    let slot:number = 0;
    async function addPartyPokemon(){
        try {
            //type:string[], species:string, slot:number, numBattles:number, statCoverage:string
            // @ts-ignore
            const species = document.getElementById("name").value.toLowerCase();

            const pk = new PartyPokemon(type, species, slot, numBattles, statCoverage);
            setParty([...party, pk]);
            slot = slot+1;
        }catch(error){
            console.error(error);
        }
    }

    return (
        <div>
            <div>
                <h1>Your Party Pokemon</h1>
                <ol>
                    {party.map((pkm:Pokemon,index) =>
                        <li key={index}>
                            <span>{pkm.species}</span>
                        </li>
                    )}
                </ol>
            </div>

            <div>
                <div>
                    <input type="text" id="name" placeholder="Enter Pokemon"/>
                    <button onClick={fetchData}>Fetch Pokemon</button>
                    <br/>
                </div>
                <div>
                    Pokemon Name: {capitalizeFirstLetter(name)} <br/>
                    Type: {type.join(" ")}<br/>
                    Number of Competitive Battles: {numBattles} <br/>
                    Most popular nature & stat spread: {statCoverage} <br/>
                    <button onClick={addPartyPokemon}>Add to Party</button>
                </div>
            </div>
        </div>
    )
}

export default Search;
