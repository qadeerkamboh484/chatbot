import React from "react";
import NavLinksContainer from "./NavLinksContainer";
import NavPrompt from "./NavPrompt";
import NewChat from "./NewChat";

const NavContent = ({
  conversations,
  activeConversationId,
  setActiveConversationId,
  newConversation,
  renameConversation,
  deleteConversation,
  setShowMenu,
  onLogout,
  user
}) => {
  return (
    <>
      <NewChat onNew={newConversation} />

      <div className="navPromptWrapper">
        {conversations.map((convo) => (
          <NavPrompt
            key={convo.id}
            convo={convo}
            active={convo.id === activeConversationId}
            onSelect={() => {
              setActiveConversationId(convo.id);
              setShowMenu(false);
            }}
            onRename={(title) => renameConversation(convo.id, title)}
            onDelete={() => deleteConversation(convo.id)}
          />
        ))}
      </div>

      <NavLinksContainer chatLog={[]} setChatLog={() => {}} onLogout={onLogout} user={user} />
    </>
  );
};

export default NavContent;
