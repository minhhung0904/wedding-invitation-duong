import { Canvas } from "./component/canvas"
import { Hero } from "./component/hero"
import { Family } from "./component/family"
import { Events } from "./component/events"
import { Story } from "./component/story"
import { Calendar } from "./component/calendar"
import { Album } from "./component/album"
import { Rsvp } from "./component/rsvp"
import { Thanks } from "./component/thanks"
import { MusicButton } from "./component/music"
import { AutoScrollButton } from "./component/autoScroll"
import { Toolbar } from "./component/toolbar"
import { Gift, GiftSection } from "./component/gift"
import { WishSidebar } from "./component/wishSidebar"

function App() {
  return (
    <div className="page">
      <main className="card">
        <Canvas>
          <Hero />
          <Family />
          <Events />
          <Story />
          <Calendar />
          <Album />
          <Rsvp />
          <GiftSection />
          <Thanks />
        </Canvas>
      </main>
      {/* các nút nổi nằm trong lớp phủ cùng khổ & cùng vị trí với thiệp */}
      <div className="overlay">
        <div className="overlay-card">
          <AutoScrollButton />
          <MusicButton />
          <Toolbar />
        </div>
      </div>
      <WishSidebar />
      <Gift />
    </div>
  )
}

export default App
