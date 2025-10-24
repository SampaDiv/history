import { NextRequest, NextResponse } from 'next/server';

interface Monument {
  id: number;
  name: string;
  location: string;
  year: number;
  description: string;
  funFacts: string[];
}

// Mock monument database
const monuments: Monument[] = [
  {
    id: 1,
    name: "Eiffel Tower",
    location: "Paris, France",
    year: 1889,
    description: "The Eiffel Tower is a wrought-iron lattice tower on the Champ de Mars in Paris, France. It is named after the engineer Gustave Eiffel, whose company designed and built the tower. Constructed from 1887 to 1889 as the entrance to the 1889 World's Fair, it was initially criticized by some of France's leading artists and intellectuals for its design, but it has become a global cultural icon of France and one of the most recognizable structures in the world.",
    funFacts: [
      "The tower is 330 meters (1,083 ft) tall, about the same height as an 81-story building",
      "It was the world's tallest man-made structure until the Chrysler Building was built in 1930",
      "The tower sways up to 7 centimeters in the wind",
      "It takes 60 tons of paint to repaint the entire tower",
      "The tower receives over 6 million visitors annually"
    ]
  },
  {
    id: 2,
    name: "Statue of Liberty",
    location: "New York, USA",
    year: 1886,
    description: "The Statue of Liberty is a neoclassical sculpture on Liberty Island in New York Harbor in New York City. The copper statue, a gift from the people of France to the people of the United States, was designed by French sculptor Frédéric Auguste Bartholdi and its metal framework was built by Gustave Eiffel. The statue is a figure of Libertas, a robed Roman liberty goddess.",
    funFacts: [
      "The statue is 151 feet tall, but with the pedestal it reaches 305 feet",
      "It was originally a shiny brown color, but oxidation turned it green",
      "The crown has 25 windows and 7 rays representing the seven seas and continents",
      "Lightning strikes the statue about 25 times per year",
      "The tablet in her left hand is inscribed with the date of American Independence"
    ]
  },
  {
    id: 3,
    name: "Big Ben",
    location: "London, England",
    year: 1859,
    description: "Big Ben is the nickname for the Great Bell of the striking clock at the north end of the Palace of Westminster in London, England. The tower is officially known as Elizabeth Tower, renamed to celebrate the Diamond Jubilee of Elizabeth II in 2012. The tower holds the largest four-faced chiming clock in the world and is the third-tallest free-standing clock tower.",
    funFacts: [
      "Big Ben actually refers to the bell, not the tower itself",
      "The tower leans slightly to the northwest by about 8.5 inches",
      "The clock faces are 23 feet in diameter",
      "The minute hands are 14 feet long and weigh about 220 pounds each",
      "The bells chime every 15 minutes"
    ]
  },
  {
    id: 4,
    name: "Colosseum",
    location: "Rome, Italy",
    year: 80,
    description: "The Colosseum is an oval amphitheatre in the centre of the city of Rome, Italy. Built of travertine limestone, tuff, and brick-faced concrete, it was the largest amphitheatre ever built. The Colosseum is situated just east of the Roman Forum. Construction began under the emperor Vespasian in AD 72 and was completed in AD 80 under his successor and heir, Titus.",
    funFacts: [
      "It could hold an estimated 50,000 to 80,000 spectators",
      "The arena floor was covered with sand to absorb blood",
      "It had a complex system of underground tunnels called the hypogeum",
      "Gladiatorial contests and public spectacles were held here for over 400 years",
      "It's considered one of the New Seven Wonders of the World"
    ]
  },
  {
    id: 5,
    name: "Taj Mahal",
    location: "Agra, India",
    year: 1653,
    description: "The Taj Mahal is an ivory-white marble mausoleum on the right bank of the river Yamuna in the Indian city of Agra. It was commissioned in 1632 by the Mughal emperor Shah Jahan to house the tomb of his favourite wife, Mumtaz Mahal; it also houses the tomb of Shah Jahan himself. The tomb is the centrepiece of a 17-hectare complex, which includes a mosque and a guest house.",
    funFacts: [
      "It took 22 years and 20,000 workers to complete",
      "The dome is made of white marble and appears to change color throughout the day",
      "It's perfectly symmetrical except for Shah Jahan's tomb, which was added later",
      "The four minarets lean slightly outward to prevent them from falling on the tomb in case of earthquake",
      "It's considered the finest example of Mughal architecture"
    ]
  },
  {
    id: 6,
    name: "Christ the Redeemer",
    location: "Rio de Janeiro, Brazil",
    year: 1931,
    description: "Christ the Redeemer is an Art Deco statue of Jesus Christ in Rio de Janeiro, Brazil, created by French sculptor Paul Landowski and built by Brazilian engineer Heitor da Silva Costa, in collaboration with French engineer Albert Caquot. The statue is 30 metres (98 ft) tall, excluding its 8-metre (26 ft) pedestal. The arms stretch 28 metres (92 ft) wide.",
    funFacts: [
      "The statue weighs 635 metric tons",
      "It's made of reinforced concrete and soapstone",
      "Lightning strikes the statue several times each year",
      "It was voted one of the New Seven Wonders of the World in 2007",
      "The statue can be seen from 20 miles away on a clear day"
    ]
  }
];

// Simple image analysis simulation
function analyzeImage(imageData: string): Monument | null {
  // In a real implementation, this would use computer vision/AI
  // For demo purposes, we'll randomly return a monument
  const randomIndex = Math.floor(Math.random() * monuments.length);
  return monuments[randomIndex];
}

export async function POST(request: NextRequest) {
  try {
    const { imageData } = await request.json();

    if (!imageData) {
      return NextResponse.json(
        { success: false, error: 'No image data provided' },
        { status: 400 }
      );
    }

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Analyze the image (mock implementation)
    const recognizedMonument = analyzeImage(imageData);

    if (recognizedMonument) {
      return NextResponse.json({
        success: true,
        monument: recognizedMonument
      });
    } else {
      return NextResponse.json({
        success: false,
        error: 'Monument not recognized'
      });
    }

  } catch (error) {
    console.error('Error processing image:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    message: 'Monument recognition API is running',
    monumentCount: monuments.length
  });
}