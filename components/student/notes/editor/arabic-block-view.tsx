import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import styles from "@/components/student/notes/editor/note-editor.module.css";

export function ArabicBlockView({ node, editor, updateAttributes }: NodeViewProps) {
  return (
    <NodeViewWrapper className={styles.arabic}>
      <NodeViewContent className={styles.arabicText} dir="rtl" lang="ar" data-placeholder={node.content.size === 0 ? "اكتب بالعربية" : undefined} />
      <input
        type="text"
        dir="auto"
        aria-label="Source"
        placeholder="Source (optional)"
        maxLength={200}
        value={(node.attrs.source as string) ?? ""}
        readOnly={!editor.isEditable}
        onChange={(e) => updateAttributes({ source: e.target.value })}
        className={styles.arabicSource}
      />
    </NodeViewWrapper>
  );
}
