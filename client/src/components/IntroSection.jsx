import React from "react";
import BotResponse from "./BotResponse";

const IntroSection = () => {
  return (
    <div id="introsection">
      <h1>
        Introducing Chatbot
        <BotResponse response=" - The Ultimate AI Assistant" />
      </h1>
      <p>
        Chatbot now has our smartest, fastest, most useful model yet, with
        thinking built in — so you get the best answer, every time.
      </p>
    </div>
  );
};

export default IntroSection;
