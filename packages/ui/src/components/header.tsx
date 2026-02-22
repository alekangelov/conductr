"use client";

import { ArrowLeft01Icon, Expand, Minus, X } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useNavigate } from "react-router";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

export function Header() {
  const navigate = useNavigate();
  const handleMinimize = async () => {
    const appWindow = getCurrentWindow();
    await appWindow.minimize();
  };
  const handleMaximize = async () => {
    const appWindow = getCurrentWindow();
    await appWindow.toggleMaximize();
  };
  const handleClose = async () => {
    const appWindow = getCurrentWindow();
    await appWindow.close();
  };

  return (
    <header
      data-tauri-drag-region
      className="sticky z-100 w-full top-0 bg-background/90 backdrop-blur-3xl border-b border-border flex items-center justify-between select-none"
    >
      <div className="flex-1 flex items-center gap-4" data-tauri-drag-region>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                size="icon-lg"
                variant="ghost"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="rounded-none w-14"
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
              </Button>
            }
          />
          <TooltipContent>Back</TooltipContent>
        </Tooltip>
        <div className="flex items-center gap-4" data-tauri-drag-region>
          <span
            className="bg-foreground rounded-sm size-6"
            role="img"
            aria-label="Conductr Logo"
          />
          <span className="font-bold">Conductr</span>
        </div>
      </div>

      <div className="flex items-center">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                size="icon-lg"
                variant="ghost"
                onClick={handleMinimize}
                aria-label="Minimize"
                className="rounded-none"
              >
                <HugeiconsIcon icon={Minus} size={18} />
              </Button>
            }
          />
          <TooltipContent>Minimize</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-lg"
                onClick={handleMaximize}
                aria-label="Maximize"
                className="rounded-none"
              >
                <HugeiconsIcon icon={Expand} size={18} />
              </Button>
            }
          />
          <TooltipContent>Maximize</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="destructive"
                size="icon-lg"
                onClick={handleClose}
                aria-label="Close"
                className="rounded-none"
              >
                <HugeiconsIcon icon={X} size={18} />
              </Button>
            }
          />
          <TooltipContent>Close</TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
