"use client";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tabs as TabsPrimitive } from "radix-ui";
import SanscriptEditor from "./_components/SanscriptEditor";
import SanscriptConvertor from "./_components/SanscriptConvertor";
import { useSearchParamsUpdater } from "@/hooks/use-search-params-updater";
import SanscriptUtils from "@/components/sanscript/sanscript-utils";

const TabsContent = TabsPrimitive.Content;

const SanscriptPage = () => {
  const { searchParams, updateSearchParams } = useSearchParamsUpdater();

  const onTabValueChanged = (value: string) => {
    updateSearchParams({ tab: value });
  };

  return (
    <main className="flex min-w-0 flex-1 flex-col gap-4 h-[calc(100vh-(--spacing(20)))]">
      <Tabs
        defaultValue={searchParams.get("tab") || "editor"}
        className="flex flex-col flex-1 space-y-6"
        onValueChange={onTabValueChanged}
      >
        <div className="flex items-center justify-between">
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-muted/50 p-1">
            <TabsTrigger value="editor" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Editor</TabsTrigger>
            <TabsTrigger value="transConv" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Convertor</TabsTrigger>
            <TabsTrigger value="utils" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Sanskrit Utils</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="editor"
          className="hidden data-[state='active']:flex flex-1"
        >
          <SanscriptEditor />
        </TabsContent>
        <TabsContent
          value="transConv"
          className="hidden data-[state='active']:flex flex-1"
        >
          <SanscriptConvertor />
        </TabsContent>
        <TabsContent
          value="utils"
          className="hidden data-[state='active']:flex flex-1 overflow-y-auto"
        >
          <SanscriptUtils />
        </TabsContent>
      </Tabs>
    </main>
  );
};

export default SanscriptPage;
