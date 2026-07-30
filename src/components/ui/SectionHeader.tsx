import { ReactNode } from "react";

import { StackAlign, VStack } from "./Stack";
import Text from "./Text";

type  SectionHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  align?: StackAlign;
};

export default function  SectionHeader({
  title,
  description,
  align = "start",
}:  SectionHeaderProps) {
  const textAlign =
    align === "center"
      ? "text-center"
      : align === "end"
        ? "text-right"
        : "text-left";

  return (
    <VStack gap="xs" align={align}>
      <Text
        className={`${textAlign} text-2xl font-bold text-foreground`}
      >
        {title}
      </Text>

      {description && (
        <Text
          className={`${textAlign} text-base text-muted-foreground`}
        >
          {description}
        </Text>
      )}
    </VStack>
  );
}