import { Link } from "react-router-dom";
import { arrow } from "../assets/icons";
import { Button } from "@/components/ui/button";
interface HomeInfoProps {
  currentStage: number;
}

const HomeInfo = ({ currentStage }: HomeInfoProps) => {
  
    return (
  
      <div className="container mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto">
           <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white 
              drop-shadow-[0_4px_10px_rgba(0,0,0,0.7)]
              animate-in fade-in slide-in-from-bottom-4 duration-1000">
              Bienvenue sur GameZone
            </h1>

            <p className="text-xl  mb-8 animate-in font-bold mb-6 text-white 
              drop-shadow-[0_4px_10px_rgba(0,0,0,0.7)]
              animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-150">
              Votre destination ultime pour les jeux vidéo, consoles et accessoires gaming
            </p>
            <div className="flex gap-4 justify-center animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
              <Link to="/shop">
                <Button size="lg" className="gaming-button">
                  Voir le Shop
                </Button>
              </Link>
              <Link to="/marketplace">
                <Button size="lg"  className="gaming-button">
                  Marketplace
                </Button>
              </Link>
            </div>
          </div>
        </div>
            
    );

  



  

};

export default HomeInfo;
