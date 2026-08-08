import { VStack } from "../ui/Stack";
import Text from "../ui/Text";

interface SectionHeaderProps {
  title: string;
  description: string;
}

export default function SectionHeader({
  title,
  description,
}: SectionHeaderProps) {
  return (
    <VStack
      gap="sm"
      className="pt-6"
    >
      <Text className="text-3xl font-bold tracking-tight text-foreground">
        {title}
      </Text>

      <Text className="max-w-sm text-base leading-6 text-muted-foreground">
        {description}
      </Text>
    </VStack>
  );
}