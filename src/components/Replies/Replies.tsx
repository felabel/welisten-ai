import { useState } from "react";
import styles from "./replies.module.scss";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useAddReplyMutation } from "../../services/protectedApi";
import { AddReplyRequest } from "../../services/api.types";

const Replies = ({ replies }: { replies: any }) => {
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const auth = useSelector((state: RootState) => state.auth.user);
  const [addReply] = useAddReplyMutation();

  const toggleReplyBox = (id: string) => {
    setActiveReplyId(activeReplyId === id ? null : id);
  };

  const [commentText, setCommentText] = useState("");
  const charLimit = 225;
  const charsLeft = charLimit - commentText.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!commentText.trim() || !auth || !activeReplyId) return;
    const payload: AddReplyRequest = {
      commentId: activeReplyId,
      text: commentText,
    };
    try {
      await addReply(payload).unwrap();
      setCommentText("");
      setActiveReplyId(null);
      toast.success("Reply added");
    } catch (error) {
      toast.error("Failed to add reply");
    }
  };

  return (
    <div className={styles.container}>
      {replies?.map((reply: any, index: number) => (
        <div key={index}>
          <div className={styles.reply}>
            <img
              src={reply.avatar || "https://placehold.co/400"}
              alt=""
              className={styles.avatar}
            />
            <div className={styles.content}>
              <h4 className={styles.commentAuthor}>{reply.user?.username}</h4>
              <p className={styles.text}>{reply.text}</p>

              {activeReplyId === reply.id && (
                <form className={styles.addComment} onSubmit={handleSubmit}>
                  <textarea
                    className={styles.commentInput}
                    placeholder="Add your reply..."
                    maxLength={charLimit}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                  <div className={styles.commentFooter}>
                    <span>{charsLeft} characters left</span>
                    <button
                      type="submit"
                      className={styles.postComment}
                      disabled={!commentText.trim() || charsLeft < 0}
                    >
                      Reply
                    </button>
                  </div>
                </form>
              )}

              <div className={styles.actions}>
                <button
                  className={styles.post_reply}
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent triggering the parent click
                    toggleReplyBox(reply.id); // Pass the reply object
                  }}
                >
                  {activeReplyId === reply.id ? "Cancel" : "Post Reply"}
                </button>
              </div>
            </div>
          </div>

          <div className={styles.line_wrapper}>
            {reply.replies?.map((nestedReply: any, i: number) => (
              <div key={i} className={styles.replies_wrapper}>
                <div className={styles.reply}>
                  <div className={styles.content}>
                    <h4 className={styles.commentAuthor}>
                      {nestedReply.user?.username}
                    </h4>
                    <p className={styles.text}>{nestedReply.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Replies;
