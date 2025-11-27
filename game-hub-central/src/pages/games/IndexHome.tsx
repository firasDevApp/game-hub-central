import React from 'react';
import './IndexHome.css';

interface CarouselItem {
  id: number;
  imageUrl: string;
  gameId: string; // Changé de 'link' à 'gameId'
  title: string;
}

interface ImageCarousel3DProps {
  items?: CarouselItem[];
  onGameSelect?: (gameId: string) => void; // Nouvelle prop pour communiquer avec le parent
}

const IndexHome: React.FC<ImageCarousel3DProps> = ({ 
  items = defaultItems,
  onGameSelect 
}) => {
  const [rotationDirection, setRotationDirection] = React.useState<'right' | 'left'>('right');

  const handleDirectionChange = (direction: 'left' | 'right') => {
    setRotationDirection(direction);
  };

  const handleItemClick = (gameId: string, event: React.MouseEvent) => {
    event.preventDefault(); // Empêche le comportement par défaut du lien
    if (onGameSelect) {
      onGameSelect(gameId);
    }
  };

  return (
    <div className="carousel">
      <div className="carousel-control-button left">
        <input 
          type="radio" 
          name="carousel-control-input"
          checked={rotationDirection === 'left'}
          onChange={() => handleDirectionChange('left')}
        />
      </div>
      <div className="carousel-control-button right">
        <input 
          type="radio" 
          name="carousel-control-input"
          checked={rotationDirection === 'right'}
          onChange={() => handleDirectionChange('right')}
        />
      </div>

      <div className={`carousel-rotation-direction ${rotationDirection}`}>
        <ul 
          className="carousel-item-wrapper" 
          style={{ '--_num-elements': items.length } as React.CSSProperties}
        >
          {items.map((item) => (
            <li 
              key={item.id}
              className="carousel-item"
              style={{
                '--_index': item.id,
                '--_image-url': `url('${item.imageUrl}')`
              } as React.CSSProperties}
            >
              <a 
                href="#" 
                onClick={(e) => handleItemClick(item.gameId, e)}
                className="carousel-link"
              >
                {item.title}
              </a>
            </li>
          ))}
          <li className="carousel-ground"></li>
        </ul>
      </div>
    </div>
  );
};

const defaultItems: CarouselItem[] = [
  {
    id: 1,
    imageUrl: '/images/1.png',
    gameId: 'memory', // Correspond à la clé dans votre objet 'scenes'
    title: 'Memory Card Game'
  },
  {
    id: 2,
    imageUrl: '/images/2.png',
    gameId: 'obby',
    title: 'Obby 2D Game'
  },
  {
    id: 3,
    imageUrl: '/images/3.png',
    gameId: 'catapult',
    title: 'Catapult Game'
  },
  {
    id: 4,
    imageUrl: '/images/4.png',
    gameId: 'tictactoe',
    title: 'Tic Tac Toe Game'
  },
  {
    id: 5,
    imageUrl: '/images/5.png',
    gameId: 'snake',
    title: 'Snake Game'
  }
];

export default IndexHome;